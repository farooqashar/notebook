import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';

import { NoteService } from '../note.service';
import { NoteWriter } from './note-writer';
import { NotesComponent } from './notes.component';

describe('NotesComponent', () => {
  let component: NotesComponent;
  let fixture: ComponentFixture<NotesComponent>;
  let write: jasmine.Spy<NoteWriter['write']>;
  let addNote: jasmine.Spy<NoteService['addNote']>;
  let getNotes: jasmine.Spy<NoteService['getNotes']>;

  beforeEach(async () => {
    write = jasmine.createSpy<NoteWriter['write']>('write').and.resolveTo();
    addNote = jasmine.createSpy<NoteService['addNote']>('addNote');
    getNotes = jasmine.createSpy<NoteService['getNotes']>('getNotes')
      .and.returnValue([{ id: 1, title: 'First', content: 'Note' }]);
    await TestBed.configureTestingModule({
      declarations: [ NotesComponent ],
      imports: [RouterModule.forRoot([])],
      providers: [
        { provide: NoteWriter, useValue: { write } },
        { provide: NoteService, useValue: { getNotes, addNote } }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds a local note and writes its trimmed title and content', async () => {
    await component.add('  New note  ', '  Text  ');

    expect(addNote).toHaveBeenCalledOnceWith({ id: 2, title: 'New note', content: 'Text' });
    expect(write).toHaveBeenCalledOnceWith('New note', 'Text');
  });

  it('does not add or write a note with a blank title or content', async () => {
    await component.add('  ', 'Text');
    await component.add('New note', '  ');

    expect(addNote).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });

  it('propagates a Firestore write failure', async () => {
    const error = new Error('Write rejected');
    write.and.rejectWith(error);

    await expectAsync(component.add('New note', 'Text')).toBeRejectedWith(error);
    expect(addNote).not.toHaveBeenCalled();
  });

  function enterDraft(title: string, content: string) {
    const element: HTMLElement = fixture.nativeElement;
    const titleInput = element.querySelector<HTMLInputElement>('#new-title')!;
    const contentInput = element.querySelector<HTMLInputElement>('#new-content')!;
    titleInput.value = title;
    contentInput.value = content;
    element.querySelector<HTMLButtonElement>('.add-button')!.click();
    return { titleInput, contentInput };
  }

  it('adds the first note to an empty list and clears its draft only after the write succeeds', async () => {
    getNotes.and.returnValue([]);
    let finishWrite!: () => void;
    write.and.returnValue(new Promise<void>(resolve => { finishWrite = resolve; }));

    const { titleInput, contentInput } = enterDraft('New note', 'Text');
    expect(titleInput.value).toBe('New note');
    expect(contentInput.value).toBe('Text');
    expect(addNote).not.toHaveBeenCalled();

    finishWrite();
    await fixture.whenStable();
    expect(write).toHaveBeenCalledOnceWith('New note', 'Text');
    expect(addNote).toHaveBeenCalledOnceWith({ id: 1, title: 'New note', content: 'Text' });
    expect(titleInput.value).toBe('');
    expect(contentInput.value).toBe('');
  });

  it('keeps both fields when Firestore rejects a submission', async () => {
    write.and.throwError('Invalid document path');

    const { titleInput, contentInput } = enterDraft('12/24', 'Keep this text');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(write).toHaveBeenCalledOnceWith('12/24', 'Keep this text');
    expect(addNote).not.toHaveBeenCalled();
    expect(titleInput.value).toBe('12/24');
    expect(contentInput.value).toBe('Keep this text');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Could not save the note');
  });
});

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

  beforeEach(async () => {
    write = jasmine.createSpy<NoteWriter['write']>('write').and.resolveTo();
    addNote = jasmine.createSpy<NoteService['addNote']>('addNote');
    await TestBed.configureTestingModule({
      declarations: [ NotesComponent ],
      imports: [RouterModule.forRoot([])],
      providers: [
        { provide: NoteWriter, useValue: { write } },
        { provide: NoteService, useValue: { getNotes: () => [{ id: 1, title: 'First', content: 'Note' }], addNote } }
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
  });
});

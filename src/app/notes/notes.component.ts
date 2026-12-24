import { Component, OnInit, signal } from '@angular/core';
import { Note } from '../note';
import { NoteService } from "../note.service";
import { NoteWriter } from './note-writer';

@Component({
  selector: 'app-notes',
  standalone: false,
  templateUrl: './notes.component.html',
  styleUrls: ['./notes.component.css']
})
export class NotesComponent implements OnInit {

  notes: Note[] = this.noteService.getNotes();
  readonly submitting = signal(false);
  readonly submissionError = signal('');

  constructor(private noteWriter: NoteWriter, private noteService:NoteService) { }


  async add(title: string, content: string): Promise<boolean> {
    title = title.trim();
    content = content.trim();

    if (!title || !content) { return false; }
    await this.noteWriter.write(title, content);
    const id = (this.noteService.getNotes().at(-1)?.id ?? 0) + 1;
    this.noteService.addNote({ title, content, id });
    this.notes = this.noteService.getNotes();
    return true;
  }

  async submit(title: HTMLInputElement, content: HTMLInputElement): Promise<void> {
    if (this.submitting()) { return; }
    const draftTitle = title.value;
    const draftContent = content.value;
    this.submitting.set(true);
    this.submissionError.set('');

    try {
      if (await this.add(draftTitle, draftContent) &&
          title.value === draftTitle && content.value === draftContent) {
        title.value = '';
        content.value = '';
      }
    } catch {
      this.submissionError.set('Could not save the note. Your draft is still here.');
    } finally {
      this.submitting.set(false);
    }
  }

  delete(note: Note): void {
    this.notes = this.notes.filter(elt => elt !== note);
    this.noteService.deleteNote(note.id);  
    }

  ngOnInit(): void {
  }

}

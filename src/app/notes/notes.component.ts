import { Component, OnInit } from '@angular/core';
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

  constructor(private noteWriter: NoteWriter, private noteService:NoteService) { }


  async add(title: string, content: string): Promise<void> {
    title = title.trim();
    content = content.trim();

    if (!title) { return; }
    if (!content) { return; }
    const new_id = this.noteService.getNotes()[this.noteService.getNotes().length -1].id + 1
    this.noteService.addNote({title,content,id: new_id} as Note);
    await this.noteWriter.write(title, content);
  }

  delete(note: Note): void {
    this.notes = this.notes.filter(elt => elt !== note);
    this.noteService.deleteNote(note.id);  
    }

  ngOnInit(): void {
  }

}

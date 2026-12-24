import { inject, Injectable } from '@angular/core';
import { Firestore } from '@angular/fire/firestore';
import { doc, setDoc } from 'firebase/firestore';

@Injectable({ providedIn: 'root' })
export class NoteWriter {
  private readonly firestore = inject(Firestore);

  write(title: string, content: string): Promise<void> {
    return setDoc(doc(this.firestore, 'notes', title), { title, content });
  }
}

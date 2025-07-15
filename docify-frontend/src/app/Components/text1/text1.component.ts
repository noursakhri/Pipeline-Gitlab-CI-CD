import {
  AfterViewInit,
  Component,
  ElementRef,
  forwardRef,
  HostListener, Inject,
  Input,
  Renderer2,
  ViewChild
} from "@angular/core"
import {ControlValueAccessor, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
@Component({
  selector: 'app-text1',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './text1.component.html',
  styleUrl: './text1.component.css'
})
export class Text1Component implements AfterViewInit {
  @ViewChild("editor") editorRef!: ElementRef;

  editorContent = "";
  disabled = false;
  showFontDropdown = false;
  showSizeDropdown = false;
  showColorPicker = false;

  fonts = [
    { name: "Sans Serif", value: "Arial, sans-serif" },
    { name: "Serif", value: "Times New Roman, serif" },
    { name: "Monospace", value: "Courier New, monospace" },
  ];

  fontSizes = [
    { name: "1", value: "1" },
    { name: "2", value: "2" },
    { name: "3", value: "3" },
    { name: "4", value: "4" },
    { name: "5", value: "5" },
    { name: "6", value: "6" },
    { name: "7", value: "7" },
  ];

  currentFont = this.fonts[0];
  currentSize = this.fontSizes[2];

  constructor(
    private renderer: Renderer2,
    public dialogRef: MatDialogRef<Text1Component>,
    @Inject(MAT_DIALOG_DATA) public data: {
      textContent: string,
      step: string, // 'initiation', 'validation', 'relance', 'cloture'
      type: string  // 'sms' ou 'email'
    }

  ) {
    this.editorContent = data.textContent || "";
  }

  ngAfterViewInit() {
    if (this.editorRef && this.editorRef.nativeElement) {
      this.editorRef.nativeElement.innerHTML = this.editorContent;
      this.renderer.setAttribute(this.editorRef.nativeElement, "contenteditable", "true");
      this.renderer.setAttribute(this.editorRef.nativeElement, "spellcheck", "false");
      this.renderer.setAttribute(this.editorRef.nativeElement, "autocorrect", "off");
      this.renderer.setAttribute(this.editorRef.nativeElement, "autocapitalize", "off");

      setTimeout(() => {
        this.editorRef.nativeElement.focus();
      }, 0);
    }
  }

  execCommand(command: string, value?: string): void {
    document.execCommand(command, false, value);
    this.updateContent();
  }

  undo(): void {
    document.execCommand("undo", false);
    this.updateContent();
  }

  redo(): void {
    document.execCommand("redo", false);
    this.updateContent();
  }

  updateContent(): void {
    if (this.editorRef && this.editorRef.nativeElement) {
      this.editorContent = this.editorRef.nativeElement.innerHTML;
    }
  }

  setFont(font: { name: string; value: string }): void {
    this.currentFont = font;
    this.execCommand("fontName", font.value);
    this.showFontDropdown = false;
  }

  setFontSize(size: { name: string; value: string }): void {
    this.currentSize = size;
    this.execCommand("fontSize", size.value);
    this.showSizeDropdown = false;
  }

  setColor(color: string): void {
    this.execCommand("foreColor", color);
    this.showColorPicker = false;
  }

  onContentChanged(event: Event): void {
    event.preventDefault();
    this.updateContent();
  }

  saveChanges(): void {
    this.dialogRef.close({
      content: this.editorContent,
      step: this.data.step,
      type: this.data.type
    });
  }


  cancel(): void {
    this.dialogRef.close();
  }

  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest(".dropdown")) {
      this.showFontDropdown = false;
      this.showSizeDropdown = false;
      this.showColorPicker = false;
    }
  }
}

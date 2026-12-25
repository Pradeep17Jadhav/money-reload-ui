"use client";

import { FileUpload } from "uireload";

type Props = {
  /** Kinds of file accepted, as in HTML. */
  accept: string;
  /** What to pick, e.g. "Choose holdings file". */
  prompt: string;
  /** What is accepted, in words. */
  hint?: string;
  /** The file in use. It can be replaced by picking another. */
  fileName?: string | null;
  disabled?: boolean;
  onPick: (file: File) => void;
  testId?: string;
};

/** Picks one file that is read in the browser. It can be chosen, dropped or pasted. */
const FilePicker = ({
  accept,
  prompt,
  hint,
  fileName,
  disabled,
  onPick,
  testId,
}: Props) => (
  <FileUpload
    accept={accept}
    data-testid={testId}
    disabled={disabled}
    hint={hint}
    onFilesAdd={([file]) => {
      if (file) onPick(file);
    }}
    prompt={fileName ? `Change file (${fileName})` : prompt}
    showList={false}
    size="sm"
    // The list is not shown, so nothing is kept: the same file can be picked again.
    value={[]}
  />
);

export default FilePicker;

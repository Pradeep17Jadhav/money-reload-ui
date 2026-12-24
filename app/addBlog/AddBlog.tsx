"use client";

import React, { useCallback, useState } from "react";
import { TextField } from "@/components/Elements";
import styles from "./AddBlog.module.css";
import { getPrompt } from "./helpers";
import SmallButton from "@/components/Buttons/SmallButton/SmallButton";

const AddBlog = () => {
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  });

  const handleInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      console.log(`${name}: ${value}`);
    },
    [],
  );

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((prev) => ({ ...prev, content: e.target.value }));
      console.log(`content: ${e.target.value}`);
    },
    []
  );

  const handleGenerate = useCallback(async () => {
    setFormData((prev) => ({ ...prev, content: getPrompt(formData.title) }));
    await navigator.clipboard.writeText(formData.content);
  }, [formData.title, formData.content]);

  return (
    <div className={styles.container}>
      <div className={styles.titleRow}>
        <TextField
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleInput}
          fullWidth
          className={styles.titleInput}
        />
        <SmallButton onClick={handleGenerate} disabled={!formData.title.length}>
          Generate & Copy
        </SmallButton>
      </div>

      <TextField
        className={styles.textarea}
        rows={30}
        name="content"
        multiline
        value={formData.content}
        onChange={handleContentChange}
        placeholder="Write your prompt here..."
      />
    </div>
  );
};

export default AddBlog;

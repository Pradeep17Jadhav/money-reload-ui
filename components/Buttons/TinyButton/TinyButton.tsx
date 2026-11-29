import React from "react";
import Button from "@/components/Buttons/Button/Button";

type Props = {
  children: React.ReactNode;
  className?: string;
  centered?: boolean;
  active?: boolean;
  roundBorder?: boolean;
  onClick?: () => void;
};

const TinyButton = (props: Props) => <Button size="tiny" {...props} />;

export default TinyButton;

import React from "react";
import Button from "@/components/Buttons/Button/Button";

type Props = {
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  centered?: boolean;
  disabled?: boolean;
  onClick?: () => void;
};

const SmallButton = (props: Props) => <Button size="small" {...props} />;

export default SmallButton;

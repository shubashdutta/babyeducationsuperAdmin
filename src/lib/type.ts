import { Control } from "react-hook-form";

export type TextAreaProps = {
  label: string;
  className?: string;
  name: string;
  control: Control<any>;
  errors: any;
  defaultValue?: string;
  validation?: any;
  isRequired?: boolean;
  height?: any;
};

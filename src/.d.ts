declare module "react-quill-new" {
  import type { ComponentType } from "react";

  export interface ReactQuillNewProps {
    value?: string;
    defaultValue?: string;
    onChange?: (
      value: string,
      delta: unknown,
      source: unknown,
      editor: unknown,
    ) => void;
    onBlur?: () => void;
    modules?: Record<string, unknown>;
    formats?: string[];
    placeholder?: string;
    theme?: string;
    readOnly?: boolean;
    className?: string;
    style?: React.CSSProperties;
    id?: string;
  }

  const ReactQuillNew: ComponentType<ReactQuillNewProps> & {
    Quill?: unknown;
  };

  export default ReactQuillNew;
}

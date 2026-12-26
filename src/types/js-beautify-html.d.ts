declare module "js-beautify/js/lib/beautify-html.js" {
  export interface HtmlBeautifyOptions {
    indent_size?: number;
    indent_char?: string;
    indent_with_tabs?: boolean;
    wrap_line_length?: number;
    end_with_newline?: boolean;
    preserve_newlines?: boolean;
    max_preserve_newlines?: number;
    extra_liners?: string[];
    unformatted?: string[];
    content_unformatted?: string[];
    inline?: string[];
  }

  export function html_beautify(source: string, options?: HtmlBeautifyOptions): string;
}

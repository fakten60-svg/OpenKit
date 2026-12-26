import type { ToolCategoryFilter, ToolDefinition } from "./tools";

function scoreTool(tool: ToolDefinition, tokens: string[]): number {
  const name = tool.name.toLowerCase();
  const tagline = tool.tagline.toLowerCase();
  const description = tool.description.toLowerCase();
  const keywords = tool.keywords.map((keyword) => keyword.toLowerCase());

  let score = 0;

  for (const token of tokens) {
    let tokenScore = 0;

    if (name.startsWith(token)) {
      tokenScore += 10;
    } else if (name.includes(token)) {
      tokenScore += 6;
    }

    if (keywords.includes(token)) {
      tokenScore += 5;
    } else if (keywords.some((keyword) => keyword.includes(token))) {
      tokenScore += 2;
    }

    if (tagline.includes(token)) tokenScore += 2;
    if (description.includes(token)) tokenScore += 1;

    if (tokenScore === 0) return -1;
    score += tokenScore;
  }

  return score;
}

export function filterTools(
  allTools: ToolDefinition[],
  query: string,
  category: ToolCategoryFilter = "all",
): ToolDefinition[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const inCategory =
    category === "all" ? allTools : allTools.filter((tool) => tool.category === category);

  if (tokens.length === 0) return inCategory;

  return inCategory
    .map((tool, index) => ({ tool, index, score: scoreTool(tool, tokens) }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.tool);
}

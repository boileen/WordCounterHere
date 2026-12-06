import { describe, expect, it } from 'vitest';
import { releasedTools, tools } from './tools';

describe('tool registry', () => {
  it('contains the nine planned launch tools with unique routes and IDs', () => {
    expect(tools).toHaveLength(9);
    expect(new Set(tools.map((tool) => tool.id)).size).toBe(tools.length);
    expect(new Set(tools.map((tool) => tool.path)).size).toBe(tools.length);
  });

  it('exposes only finished tools', () => {
    expect(releasedTools.every((tool) => tool.status === 'released')).toBe(true);
    expect(releasedTools).toHaveLength(9);
  });
});

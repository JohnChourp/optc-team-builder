import { describe, expect, it } from 'vitest';

import { CAPTAIN_COVERAGE_CLAUSE_SEPARATOR, resolveTheirStatRiders } from './captain-boost-grammar';

const split = (text: string) => resolveTheirStatRiders(text.split(CAPTAIN_COVERAGE_CLAUSE_SEPARATOR));

describe('resolveTheirStatRiders after a boost of this character (1amndjntmpc)', () => {
  it('gives "their HP" to the Class boost before it (#3299)', () => {
    expect(
      split(
        'Boosts ATK of Shooter and Driven characters by 3.75x, but boosts ATK of this character by 4.5x, their HP by 1.3x, reduces damage received by 20%',
      ),
    ).toEqual([
      'Boosts ATK of Shooter and Driven characters by 3.75x',
      'but boosts ATK of this character by 4.5x',
      'boosts HP of Shooter and Driven characters by 1.3x',
      'reduces damage received by 20%',
    ]);
  });

  it('reads "own attack" and "instead" the same way', () => {
    expect(
      split(
        'Boosts ATK of Slasher characters by 3x, but boosts own attack by 4x instead, their HP by 1.2x',
      ),
    ).toEqual([
      'Boosts ATK of Slasher characters by 3x',
      'but boosts own attack by 4x instead',
      'boosts HP of Slasher characters by 1.2x',
    ]);
  });

  it('keeps the clause whole when no crew boost came before it', () => {
    expect(split('Boosts ATK of this character by 3x, their HP by 1.2x')).toEqual([
      'Boosts ATK of this character by 3x, their HP by 1.2x',
    ]);
  });

  it('never takes this character as the target of a later "their"', () => {
    expect(
      split('Boosts ATK of Fighter characters by 2x, boosts ATK of this character by 3x, boosts their HP by 1.5x'),
    ).toEqual([
      'Boosts ATK of Fighter characters by 2x',
      'boosts ATK of this character by 3x',
      'boosts HP of Fighter characters by 1.5x',
    ]);
  });
});

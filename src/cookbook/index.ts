export interface Recipe {
  id: string;
  name: string;
  description: string;
  instructions: string;
  parameters?: any;
}

export class Cookbook {
  private recipes: Recipe[] = [];

  constructor() {
    this.loadDefaultRecipes();
  }

  private loadDefaultRecipes() {
    this.recipes.push({
      id: 'refactor',
      name: 'Code Refactor',
      description: 'Refactors a piece of code for better readability and performance.',
      instructions: 'You are a master software engineer. Refactor the following code to improve its quality while preserving functionality.'
    });

    this.recipes.push({
      id: 'research',
      name: 'Web Researcher',
      description: 'Performs deep research on a topic using internet search.',
      instructions: 'Use the internet search tool to find detailed information about the given topic. Synthesize the results into a comprehensive report.'
    });
  }

  getRecipes(): Recipe[] {
    return this.recipes;
  }

  getRecipe(id: string): Recipe | undefined {
    return this.recipes.find(r => r.id === id);
  }
}

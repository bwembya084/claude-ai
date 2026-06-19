import * as fs from 'fs/promises';
import * as path from 'path';

export class EvolutionEngine {
  private profilePath: string;
  private profile: any = {};

  constructor(userDataDir: string) {
    this.profilePath = path.join(userDataDir, 'user_profile.json');
  }

  async load() {
    try {
      const data = await fs.readFile(this.profilePath, 'utf-8');
      this.profile = JSON.parse(data);
    } catch (error) {
      this.profile = {
        preferences: {},
        interactions: 0,
        learnedFacts: []
      };
    }
  }

  async save() {
    await fs.mkdir(path.dirname(this.profilePath), { recursive: true });
    await fs.writeFile(this.profilePath, JSON.stringify(this.profile, null, 2));
  }

  getPreference(key: string) {
    return this.profile.preferences[key];
  }

  setPreference(key: string, value: any) {
    this.profile.preferences[key] = value;
  }

  recordInteraction() {
    this.profile.interactions++;
  }

  addFact(fact: string) {
    this.profile.learnedFacts.push({
      fact,
      timestamp: new Date().toISOString()
    });
  }

  getProfile() {
    return this.profile;
  }
}

import stagesJson from './stages.json';
import model from './model.json';

export interface Stage {
  id: string;
  title: string;
  does: string;
  like: string;
  misconception: string;
  product: string;
}

export const stages: Stage[] = stagesJson;
export { model };

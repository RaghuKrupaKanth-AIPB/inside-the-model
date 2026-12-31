import { index } from '../../recorded/data';
import { SourceLabel } from '../SourceLabel';

export function RecordedLabel() {
  return <SourceLabel kind="RECORDED" detail={`full-precision copy, recorded ${index.recordedOn}`} />;
}

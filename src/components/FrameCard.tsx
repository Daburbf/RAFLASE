import { GENRE_LABELS, LAYOUT_SPECS } from '../data/frames';
import type { FrameTemplate } from '../types/booth';
import { FramePreviewCanvas } from './FramePreviewCanvas';

interface FrameCardProps {
  frame: FrameTemplate;
  isSelected: boolean;
  onSelect: (frame: FrameTemplate) => void;
  headingLevel?: 'h2' | 'h3';
}

export function FrameCard({
  frame,
  isSelected,
  onSelect,
  headingLevel = 'h3',
}: FrameCardProps) {
  const Heading = headingLevel;
  const layoutSpec = LAYOUT_SPECS[frame.layout];

  return (
    <button
      type="button"
      className={`fcard ${isSelected ? 'fcard-dark' : 'fcard-light'}`}
      onClick={() => onSelect(frame)}
      aria-label={`Pakai frame ${frame.name}, genre ${GENRE_LABELS[frame.genre]}, ${layoutSpec.shortLabel}`}
    >
      <div className="fcard-stage">
        <span className="fcard-corner-notch">{layoutSpec.shortLabel}</span>

        <div className="fcard-canvas-box">
          <FramePreviewCanvas
            frame={frame}
            scale={0.34}
            showDate={false}
            ariaLabel={`Pratinjau frame ${frame.name} genre ${GENRE_LABELS[frame.genre]}`}
          />
        </div>
      </div>

      <div className="fcard-body">
        <div className="fcard-head-row">
          <Heading className="fcard-title">{frame.name}</Heading>
          {isSelected && <span className="fcard-active-label">Aktif</span>}
        </div>

        <span className="fcard-meta">{GENRE_LABELS[frame.genre]}</span>
      </div>
    </button>
  );
}

import { Cta } from "@/src/components/atoms/Cta/Cta";
import BellIcon from "public/icons/bell.svg";
import CloseIcon from "public/icons/close.svg";
import "./sound-prompt.scss";

type SoundPromptProps = {
  onTurnOn: () => void;
  onDismiss: () => void;
};

export const SoundPrompt = ({ onTurnOn, onDismiss }: SoundPromptProps) => (
  <div className="sound-prompt">
    <BellIcon className="sound-prompt__icon" />
    <div className="sound-prompt__text">
      <p className="sound-prompt__title">Hear new orders</p>
      <p className="sound-prompt__detail">
        Plays a test chime and keeps this screen awake.
      </p>
    </div>
    <Cta className="sound-prompt__cta" onClick={onTurnOn}>
      Turn on sound
    </Cta>
    <button
      type="button"
      className="sound-prompt__dismiss"
      aria-label="Not now"
      onClick={onDismiss}
    >
      <CloseIcon />
    </button>
  </div>
);

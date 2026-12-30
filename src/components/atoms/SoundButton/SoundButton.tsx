import BellIcon from "public/icons/bell.svg";
import BellOffIcon from "public/icons/bell-off.svg";
import "./sound-button.scss";

type SoundButtonProps = {
  isOn: boolean;
  onClick: () => void;
};

export const SoundButton = ({ isOn, onClick }: SoundButtonProps) => {
  const Icon = isOn ? BellIcon : BellOffIcon;

  return (
    <button
      type="button"
      className="sound-button"
      title={isOn ? "New orders ring" : "New orders are silent"}
      onClick={onClick}
    >
      <Icon />
      <span className="sound-button__label">
        {isOn ? "Sound on" : "Sound off"}
      </span>
    </button>
  );
};

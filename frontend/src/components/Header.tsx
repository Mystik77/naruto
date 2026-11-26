import { story, webcam } from "../services";
import { useGame } from "../store/gameStore";
import { isPlayScreen } from "../store/screens";

export function Header() {
  const online = useGame((s) => s.online);
  const cameraOn = useGame((s) => s.camera === "on");
  const showCamera = useGame((s) => isPlayScreen(s.screen));

  return (
    <header>
      <h1>
        <button type="button" className="title-button" onClick={() => story.openMenu()}>
          Jutsu Dojo
        </button>
      </h1>
      <div className="header-right">
        {showCamera && (
          <button id="camera-toggle" type="button" onClick={() => webcam.toggle()}>
            {cameraOn ? "Camera off (Esc)" : "Camera on (Esc)"}
          </button>
        )}
        <span className={`status ${online ? "online" : "offline"}`}>{online ? "online" : "offline"}</span>
      </div>
    </header>
  );
}

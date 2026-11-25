import { roomFurniture } from '../model/homeDemoContent';
import './home-room.css';

// 벽, 바닥과 개별 가구를 조합해 현재 미니룸 배치를 그린다.
export function HomeRoom({ room }) {
  const furniture = room.slots.filter(Boolean).map((item) => roomFurniture[item]).join(', ');
  return (
    <div className={`room-scene room-palette-${room.palette}`} role="img" aria-label={`미니룸 배치: ${furniture || '빈 방'}`}>
      <div className="room-wall" /><div className="room-floor" />
      <div className="room-window"><span /><span /></div><div className="room-picture">✦</div>
      <div className="room-furniture-grid" aria-hidden="true">
        {room.slots.map((item, index) => <div className="room-slot" key={index}>
          {item && <span className={`furniture-object furniture-${item}`}><i /><i /><i /></span>}
        </div>)}
      </div>
    </div>
  );
}

// 벽지와 여섯 위치의 가구를 바꾸고 즉시 저장한다.
export function RoomEditor({ room, onUpdate }) {
  return (
    <>
      <HomeRoom room={room} />
      <div className="room-editor-controls">
        <label>벽지 색상
          <select value={room.palette} onChange={(event) => {
            const palette = event.target.value;
            onUpdate((current) => ({ ...current, roomLayout: { ...current.roomLayout, palette } }));
          }}>
            <option value="rose">딸기 우유</option><option value="mint">민트 크림</option><option value="blue">파란 새벽</option>
          </select>
        </label>
        <div className="room-slot-controls">
          {room.slots.map((item, index) => <label key={index}>{index < 3 ? '뒤쪽' : '앞쪽'} {index % 3 + 1}
            <select value={item} onChange={(event) => {
              const furniture = event.target.value;
              onUpdate((current) => ({
                ...current, roomLayout: { ...current.roomLayout, slots: current.roomLayout.slots.map((value, slot) => slot === index ? furniture : value) },
              }));
            }}>
              <option value="">비우기</option>
              {Object.entries(roomFurniture).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>)}
        </div>
      </div>
    </>
  );
}

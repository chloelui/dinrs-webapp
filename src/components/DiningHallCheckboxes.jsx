import { DINING_HALLS } from "../data/diningHalls";

const COLUMNS = 3;

function DiningHallCheckboxes({ selected, onChange, max }) {
  const hasLimit = max !== undefined;
  const atLimit = hasLimit && selected.length >= max;

  function handleToggle(hall) {
    if (selected.includes(hall)) {
      onChange(selected.filter((h) => h !== hall));
    } else if (!atLimit) {
      onChange([...selected, hall]);
    }
  }

  // columns of 7, 7, and 5
  const rows = Math.ceil(DINING_HALLS.length / COLUMNS);

  return (
    <div>
      <div className="checkbox-grid" style={{ "--rows": rows }}>
        {DINING_HALLS.map((hall) => {
          const isChecked = selected.includes(hall);
          const isLocked = atLimit && !isChecked;
          return (
            <label key={hall} className={isLocked ? "checkbox-row is-locked" : "checkbox-row"}>
              <input type="checkbox" checked={isChecked} disabled={isLocked} onChange={() => handleToggle(hall)} />
              {hall}
            </label>
          );
        })}
      </div>
      {hasLimit && <p className="limit-note">{selected.length} of {max} selected</p>}
    </div>
  );
}

export default DiningHallCheckboxes;
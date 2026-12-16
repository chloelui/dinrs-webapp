import { useState } from "react";

function FoodAddInput({
  existingFoods,
  onAddFood,
  suggestions = [],
  autoFocus = false,
  listId = "food-suggestions",
  max,
}) {
  const [draft, setDraft] = useState("");
  const hasLimit = max !== undefined;
  const atLimit = hasLimit && existingFoods.length >= max;

  function addFood() {
    if (atLimit) return;

    const trimmed = draft.trim();
    if (trimmed === "") return;

    const food = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);

    const alreadyAdded = existingFoods.some((f) => f.toLowerCase() === food.toLowerCase());
    if (!alreadyAdded) {
      onAddFood(food);
    }
    setDraft("");
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addFood();
    }
  }

  return (
    <>
      <div className="food-add-row">
        <input
          className="form-input"
          type="text"
          placeholder={atLimit ? `Limit of ${max} reached` : "Add a food..."}
          aria-label="Add a favorite food"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          list={suggestions.length > 0 ? listId : undefined}
          autoFocus={autoFocus}
          disabled={atLimit}
        />
        {suggestions.length > 0 && (
          <datalist id={listId}>
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        )}
        <button type="button" className="btn-outline" onClick={addFood} disabled={atLimit}>
          Add
        </button>
      </div>
      {hasLimit && <p className="limit-note">{existingFoods.length} of {max} foods</p>}
    </>
  );
}

export default FoodAddInput;
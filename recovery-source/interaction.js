// Shared by the page tools in one content-script instance/frame.
let finishPicker=()=>{};
export function registerPickerCleanup(cleanup) { finishPicker=cleanup; }
export function cancelPicker() { finishPicker(); }

let clearSelection=()=>{};
export function registerSelectionCleanup(cleanup) { clearSelection=cleanup; }
export function cancelSelection() { clearSelection(); }

// draggable and droppable elements
const items = document.querySelectorAll('.item');
const left = document.querySelector('.left');
const right = document.querySelector('.right');

// We use three event handlers here:
// in the dragstart event handler, we get a reference to the element that the user dragged
items.forEach(item => {
    item.addEventListener('dragstart', (e) => {
        console.log('dragstart - (e.target)', e.target);
        setTimeout(() => e.target.classList.add("dragging"), 0);
        e.dataTransfer.setData('text/plain', e.target.id);
    } )
})

// in the dragover event handler for the target container, we call event.preventDefault(), which enables it to receive drop events.
const sections = [left, right];
sections.forEach(section => {
    section.addEventListener('dragover', (e) => {
        console.log('dragover - (e.target)', e.pageX, e.pageY);
        const id = e.dataTransfer.getData('text/plain');
        const elem = document.getElementById(id);
        // console.log('dragover - (elem)', elem);
        e.preventDefault();
    })
    
    // in the drop event handler for the drop zone, we handle moving the draggable element from the original container to the drop zone.
    section.addEventListener('drop', (e) => {
        console.log('drop - (e.target)', e.target);
        e.preventDefault();
        const id = e.dataTransfer.getData('text/plain');
        const elem = document.getElementById(id);
        elem.classList.remove("dragging");
        section.appendChild(elem);
    })
})
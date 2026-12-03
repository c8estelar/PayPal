const buttonSend = document.querySelectorAll('.btn-send')
const steps = document.querySelectorAll('[data-step]')
const regisForm = document.getElementById('regisForm')
let ActualStep = 0
regisForm.addEventListener("submit", async (event)=> {
    event.preventDefault();
    const formData = new FormData(form);
    const Usuarios = Object.fromEntries(FormData.Entries())
})
function ShowSteps(i){
    steps.forEach((step, idx) => {
        step.classList.toggle('hidden', idx!== i)
    });
    ActualStep = i

}


buttonSend.forEach(btn => {
    btn.addEventListener('click', (event)=>{
        if(ActualStep < steps.length -1){
            ShowSteps(ActualStep + 1)
        }
    })
});
const butonAll = document.getElementById("all");
const butonActive = document.getElementById("activ");
const butonCompleted = document.getElementById("complet");
const butonTema = document.getElementById("tema");
const lista = document.getElementById("taskuri");
const input = document.getElementById("input");
const ulList = document.querySelector(".tasks ul"); // Referinta constanta la UL


//  functia care salveaza starea actuala in memoria browserului
function salveazaInLocalStorage() 
{
    const taskuri = [];
    const toateLi = document.querySelectorAll(".tasks ul li");

    toateLi.forEach(li => {
        // luam textul din span sau din input daca e in mod editare
        let text = "";
        const spanText = li.querySelector('.task-text');
        const inputEdit = li.querySelector('.edit-input');
        
        if (inputEdit) 
        {
            text = inputEdit.value;
        } 
        else if (spanText) 
        {
            text = spanText.textContent;
        }

        if (text) 
        {
            taskuri.push({
                text: text,
                completed: li.classList.contains("taiat")
            });
        }
    });

    localStorage.setItem('listaTaskuri', JSON.stringify(taskuri));
}

// functia care construieste elementul vizual (pune daca e taiat sau nu)
function creeazaElementTask(text, esteTaiat = false) 
{
    const nouLI = document.createElement("li");
    nouLI.id = "taskuri"; 
    
    // daca taskul era taiat (din istoric), adaugam clasa
    if (esteTaiat) 
    {
        nouLI.classList.add("taiat");
    }

    // SPAN pentru text
    const spanText = document.createElement("span");
    spanText.className = "task-text";
    spanText.textContent = text;
    nouLI.appendChild(spanText);

    // buton de stergere
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";
    deleteBtn.className = "delete-btn";
    nouLI.appendChild(deleteBtn);

    // adaugam in lista
    ulList.appendChild(nouLI);
}

// functia care incarca datele cand deschizi pagina
function incarcaDinLocalStorage() 
{
    const dateSalvate = localStorage.getItem('listaTaskuri');
    
    if (dateSalvate) 
    {
        const taskuri = JSON.parse(dateSalvate); // transformam JSON inapoi in obiecte
        taskuri.forEach(task => {
            creeazaElementTask(task.text, task.completed);
        });
    }
}

// apelam incarcarea imediat ce porneste 
incarcaDinLocalStorage();

butonTema.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) 
    {
        butonTema.textContent = "☀️ Day Mode";
    } 
    else    
    {
        butonTema.textContent = "🌙 Night Mode";
    }
});

input.addEventListener("keypress", function (e) 
{
    if (e.key === "Enter")
    {
        let textTask = input.value;

        if (textTask.trim() !== "")
        {
            creeazaElementTask(textTask);
            salveazaInLocalStorage();
            
            input.value = "";
        }
    }
});

// click simplu pentru stergere sau taiere
ulList.addEventListener("click", function(e) 
{
    // stergere
    if (e.target.classList.contains("delete-btn")) 
    {
        e.target.parentElement.remove();
        salveazaInLocalStorage(); // salvam dupa stergere
    }
    // verificam daca am dat click pe LI 
    else if (e.target.tagName === "LI" || e.target.classList.contains("task-text")) 
    {
        const liElement = e.target.closest('li');
        
        if (liElement && !liElement.querySelector('.edit-input')) 
            {
            liElement.classList.toggle("taiat");
            salveazaInLocalStorage();
        }
    }
});

// dublu click
ulList.addEventListener("dblclick", function(e) 
{
    const targetLi = e.target.closest('li');

    // verificam daca exista si daca nu e deja in mod editare
    if (targetLi && !targetLi.querySelector('.edit-input')) 
    {
        const spanText = targetLi.querySelector('.task-text');

        if (spanText) 
        {
            const textVechi = spanText.textContent;
            const inputEdit = document.createElement("input");
            inputEdit.type = "text";
            inputEdit.value = textVechi;
            inputEdit.className = "edit-input";
            
            targetLi.replaceChild(inputEdit, spanText);
            inputEdit.focus();  // punem cursorul in input ca sa fie imediat editabil

            function salveazaEditarea() 
            {
                const textNou = inputEdit.value;
                let textFinal; // daca stergem tot textul pastram vechiul
                if (textNou.trim() === "") 
                {
                    textFinal = textVechi;
                } 
                else 
                {
                    textFinal = textNou;
                }
                
                const nouSpan = document.createElement("span");
                nouSpan.className = "task-text";
                nouSpan.textContent = textFinal;
                
                if(inputEdit.parentElement) 
                {
                    inputEdit.parentElement.replaceChild(nouSpan, inputEdit);
                    salveazaInLocalStorage();
                }
            }

            inputEdit.addEventListener("keypress", function(ev) 
            {
                if (ev.key === "Enter") 
                {
                    salveazaEditarea();
                }
            });

            //salvam cand useru da click in afara inputului
            inputEdit.addEventListener("blur", salveazaEditarea);
            // previne evenimente neprevazute la click
            inputEdit.addEventListener("click", function(ev) 
            {
                ev.stopPropagation();
            });
        }
    }
});

function filtreazaTaskuri(filtru) 
{
    const toateTaskurile = document.querySelectorAll(".tasks ul li");

    toateTaskurile.forEach(task => 
        {
        if (filtru === 'all') 
        {
            task.style.display = "flex";
        } 
        else if (filtru === 'active') 
        {
            if (task.classList.contains("taiat")) 
            {
                task.style.display = "none";
            } 
            else 
            {
                task.style.display = "flex";
            }
        } 
        else if (filtru === 'completed') 
        {
            if (task.classList.contains("taiat")) 
            {
                task.style.display = "flex";
            }
            else 
            {
                task.style.display = "none";
            }
        }
    });
}

butonAll.addEventListener("click", () => filtreazaTaskuri('all'));
butonActive.addEventListener("click", () => filtreazaTaskuri('active'));
butonCompleted.addEventListener("click", () => filtreazaTaskuri('completed'));

function updateCeas() 
{
    const now = new Date();
    
    const timeString = now.toLocaleTimeString('ro-RO');
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('ro-RO', options);

    const elementCeas = document.getElementById("ceas");
    const elementData = document.getElementById("data");

    if(elementCeas) 
    {
        elementCeas.textContent = timeString;
    }
    if(elementData) 
    {
        elementData.textContent = dateString;
    }
}

setInterval(updateCeas, 500);
updateCeas();
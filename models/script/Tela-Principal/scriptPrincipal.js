const token = localStorage.getItem("token");

if (!token){
    window.location.href = "login.html";
}

// Navegação entre as telas
function switchView(viewName, element) {
    // Esconde todas as views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    // Remove active dos botões
    document.querySelectorAll('.nav-item').forEach(nav => {
        nav.classList.remove('active');
    });

    // Ativa a view e o botão corretos
    document.getElementById('view-' + viewName).classList.add('active');
    element.classList.add('active');
}

// Lógica do Modal
const modal = document.getElementById('options-modal');
function openModal() {
    modal.classList.add('active');
}
function closeModal() {
    modal.classList.remove('active');
}

// Lógica de Limpar Input
function clearInput() {
    document.getElementById('post-input').value = '';
}


// Buscando posts ---------------------------------------------------
const btnfeed = document.querySelector("#btn-feed")
btnfeed.addEventListener("click", showposts)

async function showposts(){

    const res = await fetch("http://localhost:3000/showPosts", {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"},
    })

    if (res.status === 401 || res.status === 500) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
    }
    const dado = await res.json()
    const feed = document.querySelector("#view-feed");
    let htmlPosts = "";

    dado.forEach( post => {
        if (post.imageUrl && post.imageUrl !== "null"){
        htmlPosts += `
            <article class="glass-card">
                        <div class="post-header">
                            <button class="glass-btn" style="padding: 4px 10px;" onclick="openModal()">•••</button>
                        </div>
                        <div class="img-placeholder"><img src="${post.imageUrl}" style="width:100%; height:100%; object-fit:cover; border-radius:16px;"></div>
                        <p class="post-text">${post.content}</p>
                        <div class="post-actions">
                            <button class="glass-btn" onclick="curtirPost('${post.id}')">👍${post.curtidas}</button>
                            <button class="glass-btn">💬</button>
                        </div>
                    </article>
        `} else{
            htmlPosts += `
            <article class="glass-card">
                        <div class="post-header">
                            <button class="glass-btn" style="padding: 4px 10px;" onclick="openModal()">•••</button>
                        </div>
                        <p class="post-text">${post.content}</p>
                        <div class="post-actions">
                            <button class="glass-btn" onclick="curtirPost('${post.id}')">👍${post.curtidas}</button>
                            <button class="glass-btn" >💬</button>
                        </div>
                    </article>
        `
        }
    })
    feed.innerHTML = htmlPosts
}

showposts()

// Fazendo postagens ---------------------------------------------------

const btnPostar = document.querySelector("#btn-Postar")
btnPostar.addEventListener("click", newPost)

async function newPost(){
    const NewImg = document.querySelector("#imgNewPost")
    const textPost = document.querySelector("#post-input").value

    if (!textPost) {
        alert("Escreva algo antes de postar!");
        return; 
    }

    const res = await fetch("http://localhost:3000/newPost", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            content: textPost,
            imgUrl: "null"
        })
    })

    if (res.ok) {
        clearInput(); // Limpa a caixinha de texto
        showposts(); // Chama a função que busca os posts atualizados no banco
    } else {
        alert("Erro ao publicar o post. Tente novamente.");
    }
}

//Curtindo Post ---------------------------------------------------
async function curtirPost(postId){
    try{
    const res = await fetch("http://localhost:3000/newLike", {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            id: postId})
    })
    } catch(err){
        console.log("Erro ao curtir:", err)
    }
}

//Comentando Post ---------------------------------------------------

async function comentarPost() {
        const res = await fetch("http://localhost:3000/newPost", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify()
    })
}

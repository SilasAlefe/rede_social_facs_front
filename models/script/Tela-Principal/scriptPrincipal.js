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
                            <button class="glass-btn" onclick="toggleComments('${post.id}')">💬</button>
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
                            <button class="glass-btn" onclick="toggleComments('${post.id}')">💬</button>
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
        closeComments(); // Fecha o painel de comentários se estiver aberto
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

// =========================
// ÁREA DE COMENTÁRIOS
// =========================

// Armazena o ID do post que está com o painel de comentários aberto
let currentCommentsPostId = null;

// Escapa caracteres HTML perigosos para prevenir XSS
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Cria o elemento do overlay de comentários e insere no #app
function createCommentsOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'comments-overlay';
    overlay.className = 'comments-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Comentários');
    overlay.innerHTML = `
        <div class="comments-header">
            <h3>Comentários</h3>
            <button class="comments-close-btn" onclick="closeComments()" aria-label="Fechar comentários">✖</button>
        </div>
        <div class="comments-list" id="comments-list">
            <p class="comments-empty">Nenhum comentário ainda.</p>
        </div>
        <div class="comments-footer">
            <textarea id="comment-input" class="comment-input" placeholder="Escreva um comentário..." rows="1" maxlength="500"></textarea>
            <button class="comment-submit-btn" onclick="submitComment()">Comentar</button>
        </div>
    `;
    document.getElementById('app').appendChild(overlay);

    // Atalho: Enter envia o comentário (Shift+Enter para nova linha)
    document.getElementById('comment-input').addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submitComment();
        }
    });
}

// Inicializa o overlay assim que o script carrega
createCommentsOverlay();

// Fecha o overlay de comentários com a tecla Escape
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && document.getElementById('comments-overlay').classList.contains('active')) {
        closeComments();
    }
});

// Abre ou fecha o painel de comentários de um post
function toggleComments(postId) {
    const overlay = document.getElementById('comments-overlay');
    // Fecha o modal de opções se estiver aberto
    closeModal();
    // Se já está aberto para o mesmo post, fecha
    if (overlay.classList.contains('active') && currentCommentsPostId === postId) {
        closeComments();
        return;
    }
    // Abre o painel e renderiza os comentários do post
    currentCommentsPostId = postId;
    renderComments(postId);
    overlay.classList.add('active');
    // Trava o scroll do fundo e foca no campo de input
    document.body.style.overflow = 'hidden';
    const input = document.getElementById('comment-input');
    if (input) input.focus();
}

// Fecha o painel de comentários
function closeComments() {
    const overlay = document.getElementById('comments-overlay');
    overlay.classList.remove('active');
    currentCommentsPostId = null;
    // Limpa o campo de input
    const input = document.getElementById('comment-input');
    if (input) input.value = '';
    // Libera o scroll do fundo
    document.body.style.overflow = '';
}

// Renderiza a lista de comentários do post (placeholder visual)
// TODO: substituir por chamada à API quando o endpoint estiver disponível
function renderComments(postId) {
    const list = document.getElementById('comments-list');
    // Exemplo de comentários para demonstração visual
    const exemplosComentarios = [
        { author: 'Usuário 1', text: 'Excelente post! Muito bom.' },
        { author: 'Usuário 2', text: 'Concordo totalmente.' },
    ];

    if (exemplosComentarios.length === 0) {
        list.innerHTML = '<p class="comments-empty">Nenhum comentário ainda.</p>';
        return;
    }

    let html = '';
    exemplosComentarios.forEach(comentario => {
        html += `
            <div class="comment-item">
                <div class="comment-author">${escapeHtml(comentario.author)}</div>
                <div class="comment-text">${escapeHtml(comentario.text)}</div>
            </div>
        `;
    });
    list.innerHTML = html;
}

// Envia um novo comentário (por enquanto apenas adiciona visualmente)
// TODO: integrar com endpoint POST de comentários no backend
function submitComment() {
    const input = document.getElementById('comment-input');
    const texto = input.value.trim();

    if (!texto) return;

    const list = document.getElementById('comments-list');
    // Remove a mensagem de "nenhum comentário" se estiver presente
    const emptyMsg = list.querySelector('.comments-empty');
    if (emptyMsg) emptyMsg.remove();

    // Adiciona o novo comentário visualmente na lista (seguro contra XSS)
    const novoComentario = document.createElement('div');
    novoComentario.className = 'comment-item';

    const authorDiv = document.createElement('div');
    authorDiv.className = 'comment-author';
    authorDiv.textContent = 'Você';

    const textDiv = document.createElement('div');
    textDiv.className = 'comment-text';
    textDiv.textContent = texto;

    novoComentario.appendChild(authorDiv);
    novoComentario.appendChild(textDiv);
    list.appendChild(novoComentario);

    // Limpa o input e rola para o final
    input.value = '';
    list.scrollTop = list.scrollHeight;
}

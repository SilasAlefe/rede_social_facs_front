const btn = document.querySelector("#btnLogin")
btn.addEventListener("click", tryLogin)

async function tryLogin(){
    event.preventDefault()
    try{
    const incorrect = document.querySelector("#user-passw-inc")
    const userName = document.querySelector("#usuario").value
    const userPassword = document.querySelector("#senha").value
    const dados = {
        name: userName,
        password: userPassword
    }
    const res = await fetch("http://localhost:3000/login", {
        method: 'POST',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    })
    const dado = await res.json()
    const token = dado.token
    console.log(dado)
    console.log(token)
    if (res.status!=200){
        incorrect.style.visibility = "visible"
    } else{
        incorrect.style.visibility = "hidden"
        localStorage.setItem("token", token)
        window.location.href = "tela-principal.html"
    }
    } catch(err){
        incorrect.style.visibility = "visible"
    }
    
} 
const btn = document.querySelector("#btnLogin")

btn.addEventListener("click", tryLogin)

async function tryLogin(){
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
    console.log(dado.token)
    window.alert("Foi")
} 
const btnCad = document.querySelector("#login-btn")

btnCad.addEventListener("click", cadGeneration)

async function cadGeneration(){
    const errCad = document.querySelector("#err-Cad")
    const userr = document.querySelector("#userr")
    const password = document.querySelector("#password")
    const alert = document.querySelector("#alert")
    try{
    errCad.style.visibility = "hidden"
    const res = await fetch("http://localhost:3000/cadastro", {
        method: 'POST',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify()
    })

    const user = await res.json()
    console.log(user)

    if (res.status!=201){
        errCad.style.visibility = "visible"
    } else{
        errCad.style.visibility = "hidden"
        btnCad.style.display = "none"
        userr.innerText = `Usuário: ${user.name}`
        password.innerText = `Senha: ${user.password}`
        alert.innerText = `*Anote seu usuário e senha em um local seguro pois não terá como recuperar depois`

    }

    } catch(err){
        errCad.style.visibility = "visible"
    }
}
let currentQuiz
let index = 0
let score = 0
let timer
let selected = null

function signup() {
let emailVal = document.getElementById("email").value
let passVal = document.getElementById("password").value

auth.createUserWithEmailAndPassword(emailVal, passVal)
.then(() => {
alert("Signup successful")
showDash()
})
.catch(err => alert(err.message))
}

function login() {
let emailVal = document.getElementById("email").value
let passVal = document.getElementById("password").value

auth.signInWithEmailAndPassword(emailVal, passVal)
.then(() => {
alert("Login successful")
showDash()
})
.catch(err => alert(err.message))
}

function logout() {
auth.signOut()
location.reload()
}

function showDash() {
document.getElementById("auth").classList.add("hidden")
document.getElementById("dashboard").classList.remove("hidden")
loadLeaderboard()
}

function showCreate() {
document.getElementById("create").classList.remove("hidden")
}

function addQ() {
let div = document.createElement("div")

div.innerHTML = `
<input placeholder="Question">
<input placeholder="A">
<input placeholder="B">
<input placeholder="C">
<input placeholder="D">
<input placeholder="Answer (A/B/C/D)">
`

document.getElementById("qbox").appendChild(div)
}

function save() {
let title = document.getElementById("title").value

if(!title) {
alert("Enter quiz title")
return
}

let questions = []

document.querySelectorAll("#qbox div").forEach(d => {
let i = d.querySelectorAll("input")

if(i[0].value === "") return

questions.push({
q: i[0].value,
o: [i[1].value,i[2].value,i[3].value,i[4].value],
a: i[5].value.toUpperCase()
})
})

if(questions.length === 0) {
alert("Add at least one question")
return
}

db.collection("quizzes").add({
title: title,
questions: questions
})

alert("Quiz Saved")

document.getElementById("qbox").innerHTML = ""
document.getElementById("title").value = ""
}

function loadQuizzes() {
document.getElementById("list").innerHTML = ""

db.collection("quizzes").get().then(data => {
data.forEach(doc => {
let quiz = doc.data()

let card = document.createElement("div")
card.innerHTML = `
<h3>${quiz.title}</h3>
<button onclick="startQuiz('${doc.id}')">Start Quiz</button>
`
document.getElementById("list").appendChild(card)
})
})
}

function startQuiz(id) {
db.collection("quizzes").doc(id).get().then(doc => {
currentQuiz = doc.data()
index = 0
score = 0

document.getElementById("quiz").classList.remove("hidden")
document.getElementById("list").innerHTML = ""

loadQ()
startTimer()
})
}

function loadQ() {
selected = null

let q = currentQuiz.questions[index]
let area = document.getElementById("qarea")

area.innerHTML = `<h3>${q.q}</h3>`

q.o.forEach((opt,i) => {
let div = document.createElement("div")
div.className = "option"
div.innerText = opt

div.onclick = () => selectAnswer(div, String.fromCharCode(65+i))

area.appendChild(div)
})
}

function selectAnswer(element, ans) {
if(selected) return

selected = ans
let correct = currentQuiz.questions[index].a

document.querySelectorAll(".option").forEach(opt => {
opt.style.pointerEvents = "none"
})

if(ans === correct) {
element.style.background = "green"
score++
} else {
element.style.background = "red"

document.querySelectorAll(".option").forEach((opt,i) => {
if(String.fromCharCode(65+i) === correct) {
opt.style.background = "green"
}
})
}
}

function next() {
if(selected === null) {
alert("Select an answer")
return
}

index++

if(index < currentQuiz.questions.length) {
loadQ()
resetTimer()
} else {
showResult()
}
}

function startTimer() {
let time = 10

timer = setInterval(() => {
document.getElementById("timer").innerText = "Time: " + time
time--

if(time < 0) {
next()
}
},1000)
}

function resetTimer() {
clearInterval(timer)
startTimer()
}

function showResult() {
clearInterval(timer)

document.getElementById("quiz").classList.add("hidden")
document.getElementById("result").classList.remove("hidden")

document.getElementById("finalScore").innerText =
"Score: " + score + "/" + currentQuiz.questions.length

saveScore()
showReview()
}

function saveScore() {
let user = auth.currentUser

db.collection("scores").add({
user: user.email,
quiz: currentQuiz.title,
score: score,
total: currentQuiz.questions.length,
time: new Date()
})
}

function showReview() {
let review = document.getElementById("review")
review.innerHTML = ""

currentQuiz.questions.forEach((q,i) => {
let p = document.createElement("p")
p.innerHTML = `<b>Q${i+1}</b>: ${q.q} <br> Correct: ${q.a}`
review.appendChild(p)
})
}

function loadLeaderboard() {
db.collection("scores")
.orderBy("score","desc")
.limit(5)
.get()
.then(data => {
let board = document.getElementById("leaderboard")
board.innerHTML = "<h3>Leaderboard</h3>"

data.forEach(doc => {
let d = doc.data()
let p = document.createElement("p")
p.innerText = d.user + " - " + d.score
board.appendChild(p)
})
})
}
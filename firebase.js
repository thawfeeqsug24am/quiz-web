const firebaseConfig = {
apiKey: "AIzaSyD7ahkF5md_uxSbg-5DnYyUoslZZY7O23s",
authDomain: "quiz-app-7b111.firebaseapp.com",
projectId: "quiz-app-7b111",
storageBucket: "quiz-app-7b111.firebasestorage.app",
messagingSenderId: "576551045453",
appId: "1:576551045453:web:91c58de6c2c93ee2dfcf04",
measurementId: "G-V932WE3XXB"
}

firebase.initializeApp(firebaseConfig)

const auth = firebase.auth()
const db = firebase.firestore()
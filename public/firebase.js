// firebase.js
const firebaseConfig = {
  apiKey: "AIzaSyBMg3yaQjjZ0oJpiiU37Iwqf8Wi9xBisiY",
  authDomain: "mini-chat-28eae.firebaseapp.com",
  projectId: "mini-chat-28eae",
  storageBucket: "mini-chat-28eae.firebasestorage.app",
  messagingSenderId: "722302897613",
  appId: "1:722302897613:web:bb3b883882a8175cb80884",
  measurementId: "G-QSRGM9KSG9"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

const avatarFile = document.getElementById('avatar').files[0];
const displayName = document.getElementById('displayName').value.trim();

auth.createUserWithEmailAndPassword(email, pass)
  .then(async res => {
    const user = res.user;
    let avatarUrl = '';

    if (avatarFile) {
      const storageRef = storage.ref().child(`avatars/${user.uid}`);
      await storageRef.put(avatarFile);
      avatarUrl = await storageRef.getDownloadURL();
    }

    await db.collection('users').doc(user.uid).set({
      email,
      displayName,
      avatar: avatarUrl
    });

    window.location.href = 'chat.html';
  })
  .catch(err => alert(err.message));
const sendPostBtn = document.getElementById('sendPost');

sendPostBtn.onclick = async () => {
  const text = document.getElementById('postText').value.trim();
  const file = document.getElementById('postImage').files[0];
  if (!text && !file) return alert("Escreva algo ou escolha uma imagem");

  const user = auth.currentUser;
  let imageUrl = '';

  if (file) {
    const storageRef = storage.ref().child(`posts/${user.uid}_${Date.now()}`);
    await storageRef.put(file);
    imageUrl = await storageRef.getDownloadURL();
  }

  await db.collection('posts').add({
    text,
    userId: user.uid,
    image: imageUrl,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  document.getElementById('postText').value = '';
  document.getElementById('postImage').value = '';
};

const feedDiv = document.getElementById('feed');

db.collection('posts').orderBy('createdAt', 'desc')
  .onSnapshot(async snapshot => {
    feedDiv.innerHTML = '';
    for(const doc of snapshot.docs){
      const post = doc.data();
      const userDoc = await db.collection('users').doc(post.userId).get();
      const userData = userDoc.data();

      const div = document.createElement('div');
      div.classList.add('post');
      div.innerHTML = `
        <div class="post-header">
          <img src="${userData.avatar || 'default_avatar.png'}" width="40" height="40" style="border-radius:50%">
          <strong>${userData.displayName}</strong>
        </div>
        <p>${post.text}</p>
        ${post.image ? `<img src="${post.image}" style="max-width:100%">` : ''}
      `;
      feedDiv.appendChild(div);
    }
  });
  const changeAvatarBtn = document.getElementById('changeAvatar');
  const newAvatarInput = document.getElementById('newAvatar');
  const myAvatarImg = document.getElementById('myAvatar');
  
  changeAvatarBtn.onclick = async () => {
    const file = newAvatarInput.files[0];
    if(!file) return alert("Escolha uma imagem!");
  
    const user = auth.currentUser;
    const storageRef = storage.ref().child(`avatars/${user.uid}`);
    
    // Faz upload no Storage
    await storageRef.put(file);
    const avatarUrl = await storageRef.getDownloadURL();
  
    // Atualiza no Firestore
    await db.collection('users').doc(user.uid).update({ avatar: avatarUrl });
  
    // Atualiza a imagem na página
    myAvatarImg.src = avatarUrl;
  
    alert("Avatar atualizado!");
  };
  auth.onAuthStateChanged(async user => {
    if(!user) {
      window.location.href = 'index.html';
    } else {
      // Pega dados do Firestore
      const doc = await db.collection('users').doc(user.uid).get();
      const userData = doc.data();
      myAvatarImg.src = userData.avatar || "avatars/default_avatar.png";
      document.getElementById('myName').textContent = userData.displayName;
  
      initChat(user); // inicializa o feed
    }
  });
    
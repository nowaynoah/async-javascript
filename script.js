function simplePromise() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve("Promise completed!");
    }, 1000);
  });
}

simplePromise().then((message) => {
  console.log(message);
});

function fetchUserProfile(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = {
        id: userId,
        name: "Amaan Mawani",
        email: "amaan@example.com",
        username: "amaan_m"
      };
      resolve(user);
    }, 1000);
  });
}

fetchUserProfile(1).then((user) => {
  console.log("User profile:", user);
});

function fetchUserPosts(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const posts = [
        { postId: 1, userId: userId, title: "First Post", content: "This is my first post." },
        { postId: 2, userId: userId, title: "Second Post", content: "MMA is my favorite sport." },
        { postId: 3, userId: userId, title: "Third Post", content: "I think JavaScript is awesome." }
      ];
      resolve(posts);
    }, 1500);
  });
}

fetchUserPosts(1).then((posts) => {
  console.log("User posts:", posts);
});

function fetchPostComments(postId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.3) {
        reject(new Error("Failed to fetch comments"));
        return;
      }

      const comments = [
        { commentId: 1, postId: postId, username: "alice", comment: "Great post!" },
        { commentId: 2, postId: postId, username: "bob", comment: "Very helpful content." },
        { commentId: 3, postId: postId, username: "charlie", comment: "Thanks for sharing!" }
      ];

      resolve(comments);
    }, 2000);
  });
}

fetchPostComments(1).then((comments) => {
  console.log("Comments for post 1:", comments);
});

async function fetchDataSequentially(userId) {
  console.log("Starting sequential fetch...");
  const startTime = Date.now();

  try {
    const user = await fetchUserProfile(userId);
    console.log("User profile retrieved");

    const posts = await fetchUserPosts(userId);
    console.log("Posts retrieved");

    for (const post of posts) {
      try {
        const comments = await fetchPostComments(post.postId);
        post.comments = comments;
        console.log(`Comments retrieved for post ${post.postId}`);
      } catch (error) {
        post.comments = [];
        post.commentsError = error.message;
        console.log(`Comments failed for post ${post.postId}: ${error.message}`);
      }
    }

    const endTime = Date.now();
    console.log(`Sequential fetch took ${endTime - startTime}ms`);

    return { user, posts };
  } catch (error) {
    console.error("Error in sequential fetch:", error.message);
  }
}

async function fetchDataInParallel(userId) {
  console.log("Starting parallel fetch...");
  const startTime = Date.now();

  try {
    const [user, posts] = await Promise.all([
      fetchUserProfile(userId),
      fetchUserPosts(userId)
    ]);

    console.log("User and posts retrieved simultaneously");

    const commentsArrays = await Promise.all(
      posts.map((post) =>
        fetchPostComments(post.postId).catch((error) => {
          return { error: error.message };
        })
      )
    );

    posts.forEach((post, index) => {
      const result = commentsArrays[index];

      if (result.error) {
        post.comments = [];
        post.commentsError = result.error;
        console.log(`Comments failed for post ${post.postId}: ${result.error}`);
      } else {
        post.comments = result;
        console.log(`Comments retrieved for post ${post.postId}`);
      }
    });

    const endTime = Date.now();
    console.log(`Parallel fetch took ${endTime - startTime}ms`);

    return { user, posts };
  } catch (error) {
    console.error("Error in parallel fetch:", error.message);
  }
}

async function getUserContent(userId) {
  console.log("=== Fetching all user content ===");

  try {
    const user = await fetchUserProfile(userId);
    console.log("Step 1: User profile retrieved -", user.name);

    const posts = await fetchUserPosts(userId);
    console.log("Step 2: Posts retrieved -", posts.length);

    const commentsArrays = await Promise.all(
      posts.map((post) =>
        fetchPostComments(post.postId).catch((error) => {
          return { error: error.message };
        })
      )
    );

    posts.forEach((post, index) => {
      const result = commentsArrays[index];

      if (result.error) {
        post.comments = [];
        post.commentsError = result.error;
      } else {
        post.comments = result;
      }
    });

    console.log("Step 3: Comments retrieved");

    const allContent = {
      user: user,
      posts: posts
    };

    return allContent;
  } catch (error) {
    console.error("Failed to fetch user content:", error.message);
    throw error;
  }
}

const outputDiv = document.getElementById("output");

document.getElementById("sequentialBtn").addEventListener("click", async () => {
  outputDiv.textContent = "Loading sequential data...";
  const data = await fetchDataSequentially(1);
  displayResults(data, outputDiv);
});

document.getElementById("parallelBtn").addEventListener("click", async () => {
  outputDiv.textContent = "Loading parallel data...";
  const data = await fetchDataInParallel(1);
  displayResults(data, outputDiv);
});
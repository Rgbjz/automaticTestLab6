const request = require('supertest')

const BASE_URL = 'https://gorest.co.in/public/v2'
const TOKEN = '9737c6bdfb14c469a2f621f94635be74d1ac094d512e4e64ede604795d20fd2f'

describe('GoREST API Tests', () => {
  let userId
  let postId

  // === USERS CRUD ===
  it('GET /users - should return list of users', async () => {
    const res = await request(BASE_URL)
      .get('/users')
      .set('Authorization', `Bearer ${TOKEN}`)
      .expect(200)

    console.log('Users found:', res.body.length)
    if (res.body.length > 0) {
      console.log('First user:', res.body[0])
    }
  })

  it('POST /users - should create a new user', async () => {
    const newUser = {
      name: 'Test User ' + Date.now(),
      gender: 'male',
      email: `testuser${Date.now()}@example.com`,
      status: 'active'
    }

    const res = await request(BASE_URL)
      .post('/users')
      .set('Authorization', `Bearer ${TOKEN}`)
      .send(newUser)
      .expect(201)

    userId = res.body.id
    console.log('Created user ID:', userId)
    if (!userId) throw new Error('User not created!')
  })

  it('PATCH /users/:id - should update user data', async () => {
    const updatedData = { name: 'Updated Test User' }

    const res = await request(BASE_URL)
      .patch(`/users/${userId}`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .send(updatedData)
      .expect(200)

    console.log('Updated user name:', res.body.name)
  })

  // === NESTED RESOURCES ===
  it('POST /users/:id/posts - should create a post for user', async () => {
    const res = await request(BASE_URL)
      .post(`/users/${userId}/posts`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .send({
        title: 'Automated Test Post',
        body: 'This post was created by an automated test.'
      })
      .expect(201)

    postId = res.body.id
    console.log('Created post ID:', postId)
    if (!postId) throw new Error('Post not created!')
  })

  it('GET /users/:id/posts - should return list of user posts', async () => {
    const res = await request(BASE_URL)
      .get(`/users/${userId}/posts`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .expect(200)

    console.log(`Posts for user ${userId}:`, res.body.length)
    if (!Array.isArray(res.body)) throw new Error('Expected array of posts')
  })

  it('POST /posts/:id/comments - should create a comment for the post', async () => {
    const res = await request(BASE_URL)
      .post(`/posts/${postId}/comments`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .send({
        name: 'Automated Tester',
        email: `commenter${Date.now()}@example.com`,
        body: 'This is a comment created by a test.'
      })
      .expect(201)

    console.log('Created comment ID:', res.body.id)
    if (!res.body.id) throw new Error('Comment not created!')
  })

  it('POST /users/:id/todos - should create a todo for user', async () => {
    const res = await request(BASE_URL)
      .post(`/users/${userId}/todos`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .send({
        title: 'Finish API automation tests',
        due_on: '2025-12-31T23:59:59.000+05:30',
        status: 'pending'
      })
      .expect(201)

    console.log('Created todo ID:', res.body.id)
    if (!res.body.id) throw new Error('Todo not created!')
  })

  // === CLEANUP ===
  it('DELETE /users/:id - should delete user', async () => {
    await request(BASE_URL)
      .delete(`/users/${userId}`)
      .set('Authorization', `Bearer ${TOKEN}`)
      .expect(204)

    console.log(`User with ID ${userId} deleted`)
  })
})

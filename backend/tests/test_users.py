def test_create_and_list_users(client):
    resp = client.post("/api/users", json={"name": "New User", "email": "new@test.com", "role": "member"})
    assert resp.status_code == 201

    resp = client.get("/api/users")
    assert resp.status_code == 200
    assert any(u["email"] == "new@test.com" for u in resp.json())


def test_create_user_duplicate_email_returns_409(client):
    client.post("/api/users", json={"name": "A", "email": "dup@test.com", "role": "member"})
    resp = client.post("/api/users", json={"name": "B", "email": "dup@test.com", "role": "member"})
    assert resp.status_code == 409


def test_create_user_invalid_email_returns_422(client):
    resp = client.post("/api/users", json={"name": "A", "email": "not-an-email", "role": "member"})
    assert resp.status_code == 422

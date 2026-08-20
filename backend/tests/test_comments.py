def test_add_and_list_comments(client, seed_users):
    resp = client.post("/api/tasks", json={"title": "T", "actor_user_id": seed_users["admin"]})
    task_id = resp.json()["id"]

    resp = client.post(f"/api/tasks/{task_id}/comments", json={"user_id": seed_users["admin"], "comment": "hello"})
    assert resp.status_code == 201

    resp = client.get(f"/api/tasks/{task_id}/comments")
    assert resp.status_code == 200
    assert len(resp.json()) == 1


def test_comment_on_unknown_task_returns_404(client, seed_users):
    resp = client.post("/api/tasks/999/comments", json={"user_id": seed_users["admin"], "comment": "hi"})
    assert resp.status_code == 404

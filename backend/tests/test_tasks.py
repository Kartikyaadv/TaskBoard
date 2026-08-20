def test_create_and_get_task(client, seed_users):
    resp = client.post("/api/tasks", json={"title": "Test task", "actor_user_id": seed_users["admin"]})
    assert resp.status_code == 201
    task_id = resp.json()["id"]

    resp = client.get(f"/api/tasks/{task_id}")
    assert resp.status_code == 200
    body = resp.json()
    assert body["title"] == "Test task"
    assert body["status"] == "pending"
    assert body["activity"][0]["description"] == "Created the task"


def test_get_task_not_found(client):
    resp = client.get("/api/tasks/999")
    assert resp.status_code == 404


def test_create_task_missing_title_returns_422(client):
    resp = client.post("/api/tasks", json={"title": ""})
    assert resp.status_code == 422


def test_list_tasks_filter_by_status(client, seed_users):
    client.post("/api/tasks", json={"title": "A", "status": "pending", "actor_user_id": seed_users["admin"]})
    client.post("/api/tasks", json={"title": "B", "status": "completed", "actor_user_id": seed_users["admin"]})

    resp = client.get("/api/tasks", params={"status": "completed"})
    body = resp.json()
    assert body["total"] == 1
    assert body["items"][0]["title"] == "B"


def test_list_tasks_search(client, seed_users):
    client.post("/api/tasks", json={"title": "Fix shopify checkout bug", "actor_user_id": seed_users["admin"]})
    client.post("/api/tasks", json={"title": "Unrelated task", "actor_user_id": seed_users["admin"]})

    resp = client.get("/api/tasks", params={"search": "shopify"})
    assert resp.json()["total"] == 1


def test_pagination(client, seed_users):
    for i in range(15):
        client.post("/api/tasks", json={"title": f"Task {i}", "actor_user_id": seed_users["admin"]})

    resp = client.get("/api/tasks", params={"page": 1, "limit": 10})
    body = resp.json()
    assert len(body["items"]) == 10
    assert body["total"] == 15
    assert body["pages"] == 2


def test_update_task_invalid_status_returns_422(client, seed_users):
    resp = client.post("/api/tasks", json={"title": "T", "actor_user_id": seed_users["admin"]})
    task_id = resp.json()["id"]

    resp = client.put(f"/api/tasks/{task_id}", json={"status": "not-a-real-status"})
    assert resp.status_code == 422


def test_update_task_logs_activity(client, seed_users):
    resp = client.post("/api/tasks", json={"title": "T", "actor_user_id": seed_users["admin"]})
    task_id = resp.json()["id"]

    client.put(f"/api/tasks/{task_id}", json={"status": "in_progress", "actor_user_id": seed_users["admin"]})

    resp = client.get(f"/api/tasks/{task_id}")
    descriptions = [entry["description"] for entry in resp.json()["activity"]]
    assert "Changed status from Pending to In Progress" in descriptions


def test_assign_to_unknown_user_returns_404(client):
    resp = client.post("/api/tasks", json={"title": "T", "assigned_to": 999})
    assert resp.status_code == 404


def test_delete_requires_manager_or_admin_role(client, seed_users):
    resp = client.post("/api/tasks", json={"title": "T", "actor_user_id": seed_users["admin"]})
    task_id = resp.json()["id"]

    resp = client.delete(f"/api/tasks/{task_id}", params={"actor_user_id": seed_users["member"]})
    assert resp.status_code == 403

    resp = client.delete(f"/api/tasks/{task_id}", params={"actor_user_id": seed_users["admin"]})
    assert resp.status_code == 204

    resp = client.get(f"/api/tasks/{task_id}")
    assert resp.status_code == 404

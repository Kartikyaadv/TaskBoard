def test_dashboard_counts(client, seed_users):
    client.post("/api/tasks", json={"title": "A", "status": "pending", "actor_user_id": seed_users["admin"]})
    client.post("/api/tasks", json={"title": "B", "status": "completed", "actor_user_id": seed_users["admin"]})

    resp = client.get("/api/dashboard")
    body = resp.json()
    assert body["total_tasks"] == 2
    assert body["pending_tasks"] == 1
    assert body["completed_tasks"] == 1


def test_dashboard_my_tasks(client, seed_users):
    client.post(
        "/api/tasks",
        json={"title": "A", "assigned_to": seed_users["member"], "actor_user_id": seed_users["admin"]},
    )

    resp = client.get("/api/dashboard", params={"current_user": seed_users["member"]})
    assert resp.json()["my_tasks"] == 1


def test_dashboard_overdue(client, seed_users):
    client.post(
        "/api/tasks",
        json={"title": "Overdue", "due_date": "2000-01-01", "actor_user_id": seed_users["admin"]},
    )

    resp = client.get("/api/dashboard")
    assert resp.json()["overdue_tasks"] == 1

def test_assigning_a_task_creates_a_notification(client, seed_users):
    resp = client.post(
        "/api/tasks",
        json={"title": "T", "assigned_to": seed_users["member"], "actor_user_id": seed_users["admin"]},
    )
    assert resp.status_code == 201

    resp = client.get("/api/notifications", params={"user_id": seed_users["member"]})
    messages = [n["message"] for n in resp.json()]
    assert any("assigned" in m for m in messages)


def test_assigning_to_self_does_not_notify(client, seed_users):
    client.post(
        "/api/tasks",
        json={"title": "T", "assigned_to": seed_users["admin"], "actor_user_id": seed_users["admin"]},
    )

    resp = client.get("/api/notifications", params={"user_id": seed_users["admin"]})
    assert resp.json() == []


def test_mark_read_and_unread_count(client, seed_users):
    resp = client.post(
        "/api/tasks",
        json={"title": "T", "assigned_to": seed_users["member"], "actor_user_id": seed_users["admin"]},
    )
    task_id = resp.json()["id"]

    notification_id = client.get("/api/notifications", params={"user_id": seed_users["member"]}).json()[0]["id"]

    resp = client.get("/api/notifications/unread-count", params={"user_id": seed_users["member"]})
    assert resp.json()["count"] == 1

    resp = client.post(f"/api/notifications/{notification_id}/read")
    assert resp.status_code == 200
    assert resp.json()["is_read"] is True

    resp = client.get("/api/notifications/unread-count", params={"user_id": seed_users["member"]})
    assert resp.json()["count"] == 0


def test_comment_notifies_assignee(client, seed_users):
    resp = client.post(
        "/api/tasks",
        json={"title": "T", "assigned_to": seed_users["member"], "actor_user_id": seed_users["admin"]},
    )
    task_id = resp.json()["id"]

    client.post(f"/api/tasks/{task_id}/comments", json={"user_id": seed_users["admin"], "comment": "hi"})

    resp = client.get(
        "/api/notifications", params={"user_id": seed_users["member"], "unread_only": True}
    )
    messages = [n["message"] for n in resp.json()]
    assert any("comment" in m.lower() for m in messages)

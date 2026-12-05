import { getNotification, notify, subscribeNotification } from "./Notification.util";

it("should give every notification a new id and stop calling removed listeners", () => {
  const listener = jest.fn();
  const unsubscribe = subscribeNotification(listener);

  notify("info", "One");
  const firstId = getNotification()?.id;

  unsubscribe();
  notify("info", "One");

  expect(getNotification()?.id).not.toBe(firstId);
  expect(listener).toHaveBeenCalledTimes(1);
});

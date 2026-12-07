---
title: Log an event
summary: How to log, backdate, edit and delete events with the card, and what a pending entry is.
---

# Log an event

An event has a pet, an event type, a time, an optional note and, for a weight, a number.
You can log an event from a card or with the
[`pawsistant.log_event` service](../automation/services.md#pawsistantlog_event).

## Log with a button

Each button of the card or of the button card is 1 event type.

| Action | Result |
| --- | --- |
| Tap | Opens the log form. Select **Log Event** to save |
| Hold for half a second | Logs the event at once, at the current time |

![The log form with the time slider and a note](../../images/log-form.png)

A button that has a metric shows it in a badge. The metrics are the count of today, the
days since the last event, the hours since the last event and the last value.

## Backdate an event

The log form has a time control.

- The slider sets the minutes ago. Its range is 0 to 480 minutes.
- **Earlier date…** shows a date and time input for an older time.
- **Use slider** goes back to the slider.

![The date and time input of the log form](../../images/log-form-date.png)

A time in the future is not allowed. The form can also take a note.

## Log a weight

![The weight form with a note](../../images/weight-form.png)

A tap on the weight button opens a form with a weight field and a note field. A hold
logs nothing, because a weight needs a number.

- The unit is `lbs` or `kg`. Set it with `weight_unit` in the card.
- Pawsistant stores the weight in pounds. The card converts the value for the display.
- The weight sensor shows the last weight in pounds.

## Pending entries

A log is not always saved at once, such as on a poor network. The log shows the entry
at once as a faded row with the text **Saving…**.

- If Home Assistant answers, the row becomes a normal row.
- If there is no answer after 15 seconds, or Home Assistant reports an error, the row
  shows **Not saved yet** with **Retry** and **Discard**.
- **Retry** sends the log again. Before it sends, Pawsistant reads the event log. If the
  first log did arrive, **Retry** does not make a second event.
- **Discard** asks first, then removes the pending row. If the log still reaches Home Assistant
  later, Pawsistant removes it.

A pending entry exists only in the open page. Closing the page removes it.

## Edit an event

Each row of the event log has an edit button. The form can change the time and the note.
For a weight, it can also change the value. It cannot change the event type.

![The edit form of an event](../../images/edit-form.png)

## Delete an event

Each row of the event log has a delete button. The button opens a dialog that names the
event, with its time and note. The event is deleted only after you select **Delete entry**.
Cancel, the Escape key and a tap outside the dialog close it with no change.

![The dialog that asks before a delete](../../images/delete-confirm.png)

A delete cannot be undone. If the event used a supply, the delete gives the stock back.
If the event was logged for a care schedule, the delete also removes the completion
in Home Keeper. See [Home Keeper](../reference/home-keeper.md).

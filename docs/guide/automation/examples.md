---
title: Automation examples
summary: Automations for a medicine reminder, a walk alert and a log from a button.
---

# Automation examples

The examples use a pet named Sharky. Change the names of the sensors and of the notify
service to match your setup.

## Reminder for a medicine

This automation sends a message at 18:00 if the last medicine was more than 30 days ago.

```yaml
alias: Pawsistant medicine reminder
triggers:
  - trigger: time
    at: "18:00:00"
conditions:
  - condition: numeric_state
    entity_id: sensor.sharky_days_since_medicine
    above: 30
actions:
  - action: notify.notify
    data:
      title: Pawsistant
      message: "Sharky had no medicine for more than 30 days."
```

## Alert for a walk

This automation runs every 30 minutes. It sends a message if the last walk was more than 8
hours ago.

```yaml
alias: Pawsistant walk alert
triggers:
  - trigger: time_pattern
    minutes: "/30"
conditions:
  - condition: template
    value_template: >
      {% set last = states('sensor.sharky_most_recent_walk') %}
      {{ last not in ['unknown', 'unavailable']
         and (now() - as_datetime(last)).total_seconds() > 28800 }}
actions:
  - action: notify.notify
    data:
      message: "Sharky had no walk for 8 hours."
```

## Log an event from an automation

This automation logs a meal when a feeder entity turns on.

```yaml
alias: Log the meal of Sharky
triggers:
  - trigger: state
    entity_id: switch.feeder
    to: "on"
actions:
  - action: pawsistant.log_event
    data:
      dog: Sharky
      event_type: food
      note: Feeder
```

## Read the medicine events of 30 days

```yaml
actions:
  - action: pawsistant.list_events
    data:
      dog: Sharky
      event_type: medicine
      days: 30
    response_variable: medicine_events
```

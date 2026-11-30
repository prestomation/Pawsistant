---
title: Import and export
summary: How to export all data of Pawsistant as 1 document and import it again.
---

# Import and export

`pawsistant.export_data` returns all data as 1 document. `pawsistant.import_data` adds the
records of such a document to an installation. Both services are for administrators.

If Home Keeper is installed, its combined export calls these services. The export file of
Home Keeper then has the pets, event types, button settings, care schedules and events
of Pawsistant. The import of that file calls `import_data` for Pawsistant.

## Export

`pawsistant.export_data` returns `{format, version, data, skipped}`. The field `files_dir`
is set by Home Keeper, and Pawsistant does not use it because it has no files.

The `data` has these keys:

| Key | Content |
| --- | --- |
| `format` | The format of the document. It is `1` |
| `dogs` | A list of `{id, name, breed, birth_date, species}` |
| `event_types` | Your changes to event types. `null` marks a deleted built-in type |
| `button_metrics` | Your changes to button metrics |
| `shown_types` | The shown types of each pet, keyed by the pet id |
| `care_schedules` | The care schedules, with no Home Keeper task id |
| `events` | All events of all years, newest first |

## Import

`pawsistant.import_data` takes the `data` from `export_data` in the field `document`. You can
edit the document first.

| Field | Required | Meaning |
| --- | --- | --- |
| `document` | yes | The `data` of an export |
| `dry_run` | no | If `true`, Pawsistant checks the document and returns the report. It writes no data |
| `files_dir` | no | Set by Home Keeper. Not used |

- The import finds a pet by id, then by name. It finds a care schedule by id, then by pet
  and event type. An event must match by id. An import of the same file 2 times adds no
  duplicates.
- A record that is not in the document stays. The import never deletes a record.
- A document with a format number higher than the code is refused.
- The response is `{ok, dry_run, counts, records, problems}`. A problem is
  `{level, path, message}`, such as `events[2].dog_id`. 1 problem with the level `error`
  stops the import. Pawsistant then writes nothing.
- After an import, Pawsistant fires the event `pawsistant_data_imported` with the counts.
  If the import adds a pet, Pawsistant reloads so that the new sensors appear.
- Pawsistant then makes the Home Keeper tasks of the care schedules again.

Run the import with `dry_run: true` first, and read `problems`.

## Import a list of events

`pawsistant.import_events` adds events from a list. It is for administrators. An event
whose `id` exists is skipped.

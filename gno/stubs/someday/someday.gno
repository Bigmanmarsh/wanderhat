// Package someday is a TEST STUB of Someday's OutboxJSON. Never deployed.
// The real one returns a JSON array of capsules, each with a "status" field.
package someday

var outbox = map[string]string{}

func OutboxJSON(sender address, limit uint64) string {
	if s, ok := outbox[sender.String()]; ok {
		return s
	}
	return "[]"
}

func SetOutbox(cur realm, sender address, json string) { outbox[sender.String()] = json }

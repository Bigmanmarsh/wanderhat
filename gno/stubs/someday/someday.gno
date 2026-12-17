// Package someday is a TEST STUB of Someday's OutboxJSON and InboxJSON. Never deployed.
// The real ones return a JSON array of capsules, each with a "status" field.
package someday

var outbox = map[string]string{}
var inbox = map[string]string{}

func OutboxJSON(sender address, limit uint64) string {
	if s, ok := outbox[sender.String()]; ok {
		return s
	}
	return "[]"
}

func InboxJSON(recipient address, limit uint64) string {
	if s, ok := inbox[recipient.String()]; ok {
		return s
	}
	return "[]"
}

func SetOutbox(cur realm, sender address, json string) { outbox[sender.String()] = json }

func SetInbox(cur realm, recipient address, json string) { inbox[recipient.String()] = json }

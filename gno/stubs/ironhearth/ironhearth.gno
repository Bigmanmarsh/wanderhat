// Package ironhearth is a TEST STUB of Ironhearth Raid's GetRaiderSummary. Never deployed.
package ironhearth_v5

var raiders = map[string]string{}

func GetRaiderSummary(addr string) string {
	if s, ok := raiders[addr]; ok {
		return s
	}
	return `{"enlisted":false}`
}

func SetRaider(cur realm, addr address, json string) { raiders[addr.String()] = json }

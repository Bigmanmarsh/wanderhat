// Package users is a TEST STUB of gno.land/r/sys/users. Never deployed.
package users

type UserData struct {
	addr     address
	username string
}

func (u UserData) Name() string  { return u.username }
func (u UserData) Addr() address { return u.addr }

var byAddr = map[string]*UserData{}

func ResolveAddress(addr address) *UserData { return byAddr[addr.String()] }

func SetName(cur realm, a address, name string) { byAddr[a.String()] = &UserData{addr: a, username: name} }

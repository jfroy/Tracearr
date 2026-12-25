# Silo peer geolocation

Set SILO_PEER_GEO_URL to the HTTPS origin of the Silo Tailscale plugin's private resolver. For multiple Silo servers, set SILO_PEER_GEO_SERVER_ID to the matching Tracearr server ID to prevent cross-tailnet lookups. Without a URL the poller retains its usual behavior.

Mount ca.crt, tls.crt and tls.key in /etc/silo-peer-geo. The client certificate needs client auth usage and the exact DNS SAN tracearr-peer-geo. Use the CA that signs the resolver and restrict access to both certificates. No extra GeoIP database is needed.

Active playback polls, including socket reconciliation, request the current path again even for an unchanged overlay address. Only local MaxMind City and ASN readers receive the direct IP. The session retains the overlay IP and the latest location, including unknown after relay or resolver failure. Ended sessions retain their last placement. This does not backfill prior sessions or record a travel timeline.

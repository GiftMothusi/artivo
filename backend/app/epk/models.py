from pydantic import BaseModel
from typing import Optional, List


class SocialLinks(BaseModel):
    instagram: Optional[str] = ""
    tiktok: Optional[str] = ""
    youtube: Optional[str] = ""
    spotify: Optional[str] = ""
    boomplay: Optional[str] = ""
    audiomack: Optional[str] = ""


class StatItem(BaseModel):
    platform: str
    value: str
    label: str
    color: str


class TrackItem(BaseModel):
    title: str
    featuring: Optional[str] = ""
    duration: Optional[str] = ""
    streams: Optional[str] = ""
    year: Optional[str] = ""
    url: Optional[str] = ""


class PressItem(BaseModel):
    outlet: str
    quote: str
    date: str


class ShowItem(BaseModel):
    name: str
    date: str
    venue: str


class PhotoItem(BaseModel):
    url: str
    caption: Optional[str] = ""
    path: Optional[str] = ""


class EPKUpdate(BaseModel):
    name: Optional[str] = None
    tagline: Optional[str] = None
    location: Optional[str] = None
    genres: Optional[List[str]] = None
    bio: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    website: Optional[str] = None
    social: Optional[SocialLinks] = None
    stats: Optional[List[StatItem]] = None
    tracks: Optional[List[TrackItem]] = None
    press: Optional[List[PressItem]] = None
    shows: Optional[List[ShowItem]] = None
    photos: Optional[List[PhotoItem]] = None
